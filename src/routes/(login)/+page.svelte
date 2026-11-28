<script>
  import * as aplicativo from "../../kapivatar.js"
  import { goto } from "$app/navigation"

  let dialogo_erro_diretorio

  const navegar = (url) => goto(url)

  const selecionar_diretorio = async () => {
    try {
      await aplicativo.abrir_perfil()
      await navegar("/perfil")
    } catch (erro) {
      console.error("Erro ao selecionar o diretório do perfil:", erro)
      dialogo_erro_diretorio.showModal()
    }
  }

  const continuar_sem_diretorio_local = async () => {
    await aplicativo.continuar_sem_diretorio_local()
    dialogo_erro_diretorio.close()
    await navegar("/perfil")
  }

  const tentar_novamente = async () => {
    dialogo_erro_diretorio.close()
    await selecionar_diretorio()
  }
</script>

<svelte:head>
  <title>Início · Kapivatar</title>
</svelte:head>

<p>Entrar no Kapivatar</p>
<button class="botao-login-secundario" onclick={selecionar_diretorio}>
  <span class="material-symbols-outlined">folder_shared</span>
  <span>Selecionar diretório do perfil</span>
</button>
<button class="botao-login-secundario" onclick={() => navegar("/dispositivos/parear/receber")}>
  <span class="material-symbols-outlined">devices</span>
  <span>Perfil de outro dispositivo</span>
</button>
<dialog
  bind:this={dialogo_erro_diretorio}
  aria-labelledby="titulo-erro-diretorio"
  aria-describedby="descricao-erro-diretorio"
>
  <h2 id="titulo-erro-diretorio">Não foi possível carregar o diretório</h2>
  <p id="descricao-erro-diretorio">
    Não foi possível carregar um diretório do usuário para armazenar os dados do perfil.
  </p>
  <div class="acoes-dialogo-diretorio">
    <button type="button" class="botao-destrutivo" onclick={continuar_sem_diretorio_local}>
      continuar sem diretório local
    </button>
    <button type="button" class="botao-terciario" onclick={tentar_novamente}>
      tentar novamente
    </button>
  </div>
</dialog>

<style>
  dialog {
    max-width: min(32em, calc(100% - 4em));
    border: 0;
    border-radius: 1em;
    background-color: #333;
    color: #eee;
  }

  dialog::backdrop {
    background-color: rgb(0 0 0 / 70%);
  }

  dialog h2 {
    margin-top: 0;
  }

  .acoes-dialogo-diretorio {
    display: flex;
    justify-content: flex-end;
    gap: 0.5em;
  }

  .botao-terciario {
    background: transparent;
  }

  .botao-terciario:hover {
    background-color: #444;
  }

  .botao-destrutivo {
    background-color: #a33;
  }

  .botao-destrutivo:hover {
    background-color: #c44;
  }
</style>
