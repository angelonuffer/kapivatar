<script>
  import LayoutAplicativo from "../LayoutAplicativo.svelte"
</script>

<svelte:head>
  <title>Página não encontrada · Kapivatar</title>
</svelte:head>

<section class="pagina-nao-encontrada" aria-labelledby="titulo-pagina-nao-encontrada">
    <span class="material-symbols-outlined icone-erro" aria-hidden="true">
        search_off
    </span>
    <h1 id="titulo-pagina-nao-encontrada">Página não encontrada</h1>
    <p>O endereço acessado não existe ou foi movido.</p>
    <a href="/">
        <span class="material-symbols-outlined" aria-hidden="true">home</span>
        <span>Voltar ao início</span>
    </a>
</section>

<style>
  .pagina-nao-encontrada {
    display: flex;
    width: 100%;
    min-height: calc(100vh - 3em);
    box-sizing: border-box;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
  }

  .pagina-nao-encontrada h1 {
    margin: 0.25em 0;
  }

  .pagina-nao-encontrada p {
    margin: 0 0 1.5em;
    color: #bbb;
  }

  .pagina-nao-encontrada a {
    background-color: var(--cor-primaria);
  }

  .icone-erro {
    font-size: 5em;
    color: var(--cor-primaria-clara);
  }

  @media (max-width: 767px) {
    .pagina-nao-encontrada {
      min-height: calc(100vh - 5em);
    }
  }
</style>
