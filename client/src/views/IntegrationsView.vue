<script setup>
import HeaderView from '@/views/HeaderView.vue';
import { integrations } from '@/data/integrations';
</script>

<template>
  <HeaderView />
  <main id="main-content" class="scroll-offset">
    <div class="container">
      <h2 class="page-heading">Integrations &amp; Use Cases</h2>
      <p class="lead mb-4">
        Websites that use Bioenergy.org, and examples you can follow to use it in your own research.
      </p>

      <div class="row g-4">
        <div v-for="item in integrations" :key="item.id" class="col-lg-6">
          <article class="entry">
            <component :is="item.illustration" class="illustration" />
            <div class="entry-text">
              <h3 class="subsection-header">{{ item.title }}</h3>
              <p class="text-muted">{{ item.kind }} by {{ item.by }}</p>
              <p>{{ item.blurb }}</p>
              <a
                v-if="item.href" :href="item.href" class="btn btn-success mt-auto align-self-start"
                target="_blank" rel="noopener noreferrer"
              >
                {{ item.action }} <i class="bi bi-box-arrow-up-right ms-1" aria-hidden="true"></i>
                <span class="visually-hidden">(opens in a new tab)</span>
              </a>
              <router-link v-else :to="item.to" class="btn btn-success mt-auto align-self-start">
                {{ item.action }}
              </router-link>
            </div>
          </article>
        </div>
      </div>

      <p class="mt-5">
        Have you built something with Bioenergy.org?
        <router-link :to="{ name: 'contact' }">Tell us about it</router-link>, and we may add it here.
      </p>
    </div>
  </main>
</template>

<style scoped>
.entry {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #fff;
  border: 1px solid #ddd;
}
.illustration {
  display: block;
  width: 100%;
  height: auto;
}
.entry-text {
  display: flex;
  flex: 1;
  flex-direction: column;
  padding: 1.5rem;
}
.btn-success {
  background-color: #04652f;
  border-color: #04652f;
  color: #fff;
}
.btn-success:hover {
  background-color: #0a8843;
}
</style>
