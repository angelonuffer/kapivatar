<script>
  import { page } from "$app/state"

  let { children } = $props()
</script>

<div class="layout-aplicativo">
  <nav class="barra-navegacao" aria-label="Navegação principal">
    <a
      href="/"
      class:ativo={page.url.pathname === "/"}
      aria-label="Início"
      title="Início"
    >
      <span class="material-symbols-outlined" aria-hidden="true">home</span>
    </a>
    <a
      href="/perfil"
      class:ativo={page.url.pathname.startsWith("/perfil")}
      aria-label="Perfil"
      title="Perfil"
    >
      <span class="material-symbols-outlined" aria-hidden="true">person</span>
    </a>
  </nav>

  <main class="conteudo-aplicativo">
    {@render children()}
  </main>
</div>

<style>
  .layout-aplicativo {
    display: flex;
    flex-direction: row;
    width: 100%;
    min-height: 100vh;
  }

  .barra-navegacao {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5em;
    width: 72px;
    padding: 1em 0.5em;
    box-sizing: border-box;
    border-right: 1px solid #333;
  }

  .barra-navegacao a {
    justify-content: center;
    width: 48px;
    height: 48px;
    padding: 0;
  }

  .conteudo-aplicativo {
    flex: 1;
    min-width: 0;
    padding: 1.5em;
    box-sizing: border-box;
  }

  @media (max-width: 767px) {
    .layout-aplicativo {
      flex-direction: column;
    }

    .barra-navegacao {
      flex-direction: row;
      justify-content: center;
      width: 100%;
      height: 64px;
      border-right: 0;
      border-bottom: 1px solid #333;
    }

    .conteudo-aplicativo {
      padding: 1em;
    }
  }
</style>
