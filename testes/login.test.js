import { fireEvent, render, screen, waitFor } from "@testing-library/svelte"
import { beforeEach, describe, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => ({
  obter_diretorio: vi.fn(),
  abrir_perfil: vi.fn(),
  continuar_sem_diretorio_local: vi.fn(),
  goto: vi.fn(),
}))

vi.mock("../src/kapivatar.js", () => ({
  obter_diretorio: mocks.obter_diretorio,
  abrir_perfil: mocks.abrir_perfil,
  continuar_sem_diretorio_local: mocks.continuar_sem_diretorio_local,
}))

vi.mock("$app/navigation", () => ({
  goto: mocks.goto,
}))

import PaginaLogin from "../src/routes/(login)/+page.svelte"

beforeEach(() => {
  mocks.obter_diretorio.mockReset()
  mocks.abrir_perfil.mockReset()
  mocks.continuar_sem_diretorio_local.mockReset()
  mocks.goto.mockReset()

  HTMLDialogElement.prototype.showModal ??= vi.fn(function () {
    this.open = true
  })
  HTMLDialogElement.prototype.close ??= vi.fn(function () {
    this.open = false
  })
})

describe("Página de login", () => {
  it("exibe as opções de entrada após verificar que não há perfil selecionado", async () => {
    mocks.obter_diretorio.mockResolvedValue(null)

    render(PaginaLogin)

    expect(screen.queryByText("Entrar no Kapivatar")).not.toBeInTheDocument()

    expect(await screen.findByText("Entrar no Kapivatar")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /Selecionar diretório do perfil/i })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /Perfil de outro dispositivo/i })).toBeInTheDocument()
  })

  it("abre o perfil selecionado e navega para /perfil", async () => {
    mocks.obter_diretorio.mockResolvedValue(null)
    mocks.abrir_perfil.mockResolvedValue(undefined)

    render(PaginaLogin)
    await screen.findByText("Entrar no Kapivatar")

    await fireEvent.click(screen.getByRole("button", { name: /Selecionar diretório do perfil/i }))

    await waitFor(() => expect(mocks.abrir_perfil).toHaveBeenCalledOnce())
    expect(mocks.goto).toHaveBeenCalledWith("/perfil")
  })

  it("navega para a recepção de perfil de outro dispositivo", async () => {
    mocks.obter_diretorio.mockResolvedValue(null)

    render(PaginaLogin)
    await screen.findByText("Entrar no Kapivatar")

    await fireEvent.click(screen.getByRole("button", { name: /Perfil de outro dispositivo/i }))

    expect(mocks.goto).toHaveBeenCalledWith("/dispositivos/parear/receber")
  })

  it("exibe o diálogo de erro quando não consegue selecionar o diretório", async () => {
    mocks.obter_diretorio.mockResolvedValue(null)
    mocks.abrir_perfil.mockRejectedValue(new Error("Diretório inválido"))
    vi.spyOn(console, "error").mockImplementation(() => {})

    render(PaginaLogin)
    await screen.findByText("Entrar no Kapivatar")

    await fireEvent.click(screen.getByRole("button", { name: /Selecionar diretório do perfil/i }))

    expect(await screen.findByRole("heading", { name: "Não foi possível carregar o diretório" })).toBeInTheDocument()
  })

  it("continua sem diretório local pelo diálogo de erro", async () => {
    mocks.obter_diretorio.mockResolvedValue(null)
    mocks.abrir_perfil.mockRejectedValue(new Error("Diretório inválido"))
    mocks.continuar_sem_diretorio_local.mockResolvedValue(undefined)
    vi.spyOn(console, "error").mockImplementation(() => {})

    render(PaginaLogin)
    await screen.findByText("Entrar no Kapivatar")
    await fireEvent.click(screen.getByRole("button", { name: /Selecionar diretório do perfil/i }))
    await screen.findByRole("heading", { name: "Não foi possível carregar o diretório" })

    await fireEvent.click(screen.getByRole("button", { name: "continuar sem diretório local" }))

    await waitFor(() => expect(mocks.continuar_sem_diretorio_local).toHaveBeenCalledOnce())
    expect(mocks.goto).toHaveBeenCalledWith("/perfil")
  })
})
