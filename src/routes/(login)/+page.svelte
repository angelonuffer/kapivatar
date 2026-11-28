<script>
  import * as aplicativo from "../../kapivatar.js"
  import { goto } from "$app/navigation"

  let erro_selecao = $state("")

  const navegar = (url) => goto(url)

  const selecionar_diretorio = async () => {
    erro_selecao = ""
    try {
      await aplicativo.abrir_perfil()
      await navegar("/perfil")
    } catch (erro) {
      if (erro?.name !== "AbortError") {
        console.error("Erro ao selecionar o diretório do perfil:", erro)
        erro_selecao = "Não foi possível acessar o diretório selecionado. Tente novamente."
      }
    }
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
{#if erro_selecao}
  <p role="alert">{erro_selecao}</p>
{/if}
