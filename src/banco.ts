type PerfilHandle = FileSystemDirectoryHandle

type HandleComPermissao = FileSystemDirectoryHandle & {
  queryPermission(options: { mode: "read" | "readwrite" }): Promise<PermissionState>
  requestPermission(options: { mode: "read" | "readwrite" }): Promise<PermissionState>
}

type WindowComDiretorios = Window & {
  showDirectoryPicker(options?: { mode?: "read" | "readwrite" }): Promise<HandleComPermissao>
}

let databasePromise: Promise<IDBDatabase> | null = null
let perfilHandle: FileSystemDirectoryHandle | null = null
let writeTimer: ReturnType<typeof setTimeout> | null = null
let writeQueue: Promise<unknown> = Promise.resolve()

const openDatabase = (): Promise<IDBDatabase> => {
  if (!databasePromise) {
    databasePromise = new Promise((resolve, reject) => {
      const request = indexedDB.open("kapivatar", 1)
      request.onupgradeneeded = () => {
        const db = request.result
        if (!db.objectStoreNames.contains("dados")) db.createObjectStore("dados")
        if (!db.objectStoreNames.contains("config")) db.createObjectStore("config")
      }
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }
  return databasePromise
}

const transaction = async <T>(
  storeName: "dados" | "config",
  mode: IDBTransactionMode,
  operation: (store: IDBObjectStore) => IDBRequest<T> | void,
): Promise<T | undefined> => {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, mode)
    const store = tx.objectStore(storeName)
    let request: IDBRequest<T> | undefined
    try {
      const result = operation(store)
      if (result) request = result as IDBRequest<T>
    } catch (error) {
      reject(error)
      return
    }
    tx.oncomplete = () => resolve(request ? request.result : undefined)
    tx.onerror = () => reject(tx.error)
    tx.onabort = () => reject(tx.error)
  })
}

export const ler_dado = async (chave: string): Promise<unknown> =>
  (await transaction("dados", "readonly", store => store.get(chave))) as unknown

export const existe_dado = async (chave: string): Promise<boolean> => {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const tx = db.transaction("dados", "readonly")
    const request = tx.objectStore("dados").count(IDBKeyRange.only(chave))
    request.onsuccess = () => resolve(request.result > 0)
    request.onerror = () => reject(request.error)
  })
}

export const listar_dados = async (): Promise<[string, unknown][]> => {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const tx = db.transaction("dados", "readonly")
    const store = tx.objectStore("dados")
    const result: [string, unknown][] = []
    const keys = store.getAllKeys()
    const values = store.getAll()
    keys.onsuccess = () => {
      values.onsuccess = () => {
        result.push(...keys.result.map((key, index) => [String(key), values.result[index]] as [string, unknown]))
        resolve(result)
      }
    }
    tx.onerror = () => reject(tx.error)
  })
}

export const listar_referencias_texto = async (): Promise<[string, unknown][]> => {
  const dados = await listar_dados()
  return dados.filter(([chave, valor]) =>
    typeof chave === "string" && /^[a-f0-9]{64}$/i.test(chave) &&
    typeof valor === "string"
  )
}

const hasWritePermission = async (handle: PerfilHandle): Promise<boolean> => {
  const permissoes = handle as HandleComPermissao
  if (!permissoes.queryPermission) return false
  return (await permissoes.queryPermission({ mode: "readwrite" })) === "granted"
}

const requestWritePermission = async (handle: PerfilHandle): Promise<boolean> => {
  const permissoes = handle as HandleComPermissao
  if (!permissoes.requestPermission) return false
  if (await hasWritePermission(handle)) return true
  return (await permissoes.requestPermission({ mode: "readwrite" })) === "granted"
}

const ensureWritePermission = async (): Promise<void> => {
  if (!perfilHandle) throw new Error("Nenhum perfil está aberto.")
  if (!(await requestWritePermission(perfilHandle))) {
    throw new Error("Permissão de escrita não concedida para o diretório do perfil.")
  }
}

const gravar_perfil_no_diretorio = async () => {
  if (!perfilHandle) return
  if (!(await hasWritePermission(perfilHandle))) return
  const perfil = await ler_dado("perfil")
  if (!perfil || typeof perfil !== "object" || Array.isArray(perfil)) return
  const handle = await perfilHandle.getFileHandle("perfil.json", { create: true })
  const writable = await handle.createWritable()
  await writable.write(JSON.stringify(perfil))
  await writable.close()
}

const reiniciar_debounce_perfil = () => {
  if (writeTimer) clearTimeout(writeTimer)
  writeTimer = setTimeout(() => {
    writeTimer = null
    gravar_perfil_no_diretorio().catch(erro => console.error("Erro ao sincronizar perfil.json:", erro))
  }, 2000)
}

const enfileirar_modificacao = <T>(operacao: () => Promise<T>): Promise<T> => {
  const atual = writeQueue.then(operacao)
  writeQueue = atual.catch(() => {})
  return atual
}

export const gravar_dado = (chave: string, valor: unknown): Promise<void> =>
  enfileirar_modificacao(async () => {
    await ensureWritePermission()
    await transaction("dados", "readwrite", store => store.put(valor, chave))
    reiniciar_debounce_perfil()
  })

export const remover_dado = (chave: string): Promise<void> =>
  enfileirar_modificacao(async () => {
    await ensureWritePermission()
    await transaction("dados", "readwrite", store => store.delete(chave))
    reiniciar_debounce_perfil()
  })

export const gravar_handle_do_perfil = (handle: PerfilHandle): Promise<void> =>
  transaction("config", "readwrite", store => store.put(handle, "diretorio_perfil")).then(() => undefined)

export const obter_handle_do_perfil = async (): Promise<PerfilHandle | null> => {
  if (perfilHandle) return perfilHandle
  perfilHandle = (await transaction("config", "readonly", store => store.get("diretorio_perfil")) as PerfilHandle | undefined) || null
  return perfilHandle
}

export const remover_handle_do_perfil = async (): Promise<void> => {
  perfilHandle = null
  await transaction("config", "readwrite", store => store.delete("diretorio_perfil"))
  if (writeTimer) {
    clearTimeout(writeTimer)
    writeTimer = null
  }
}

export const criar_diretorio_perfil = async (): Promise<PerfilHandle> => {
  const seletor = window as unknown as WindowComDiretorios
  if (typeof seletor.showDirectoryPicker !== "function") {
    throw new Error("Este navegador não oferece suporte à seleção de diretórios.")
  }
  const handle = await seletor.showDirectoryPicker({ mode: "read" })
  await handle.getDirectoryHandle("objetos", { create: true })
  perfilHandle = handle
  await gravar_handle_do_perfil(handle)
  return handle
}

export const abrir_diretorio_perfil = async (): Promise<PerfilHandle> => {
  const seletor = window as unknown as WindowComDiretorios
  if (typeof seletor.showDirectoryPicker !== "function") {
    throw new Error("Este navegador não oferece suporte à seleção de diretórios.")
  }
  const handle = await seletor.showDirectoryPicker({ mode: "read" })
  await handle.getDirectoryHandle("objetos", { create: true })
  const fileHandle = await handle.getFileHandle("perfil.json").catch(() => null)
  if (fileHandle) {
    const file = await fileHandle.getFile()
    const perfil = JSON.parse(await file.text())
    await transaction("dados", "readwrite", store => store.clear()).then(async () => {
      if (perfil && typeof perfil === "object" && !Array.isArray(perfil)) {
        await transaction("dados", "readwrite", store => store.put(perfil, "perfil"))
      }
    })
  }
  perfilHandle = handle
  await gravar_handle_do_perfil(handle)
  return handle
}

export const obter_diretorio_perfil = async (): Promise<PerfilHandle | null> =>
  obter_handle_do_perfil()

export const obter_diretorio_objetos = async (): Promise<FileSystemDirectoryHandle | null> => {
  const perfil = await obter_diretorio_perfil()
  if (!perfil) return null
  return perfil.getDirectoryHandle("objetos", { create: false })
}
