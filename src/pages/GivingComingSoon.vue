<template>
  <section class="soon">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
    <h1>Coming Soon</h1>
    <p>Online giving is being prepared. For now, you can give at church during the Sabbath service.</p>
    <p lang="sw">Huduma ya utoaji mtandaoni inakuja hivi karibuni.</p>
    <RouterLink to="/contact" class="btn-primary">Contact the church</RouterLink>
  </section>
</template>

<style scoped>
.soon { min-height: 70vh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1rem; padding: 6rem 1.5rem 3rem; text-align: center; }
svg { width: 4rem; height: 4rem; color: #eab308; }
h1 { font-size: clamp(2rem, 8vw, 3.5rem); font-weight: 700; color: var(--color-heading); }
p { max-width: 32rem; color: var(--color-text-muted); }
</style>
