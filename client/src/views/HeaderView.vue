<script setup lang="ts">
import {RouterLink, useRoute, useRouter} from "vue-router";
import headerIcon from "@/assets/brc-bioenergy-icon-v2.png"
import {onBeforeMount, ref, watch, onMounted} from "vue"; // Fixed import
import {useSearchStore} from '@/store/searchStore';

const docs_link = import.meta.env.VITE_BIOENERGY_ORG_API_URI + "/api-docs";

</script>

<template>
  <header class="sticky-sm-top p-3 shadow-sm bg-white">
    <a href="#main-content"
      class="visually-hidden-focusable position-absolute top-0 start-0 p-2 bg-white text-dark z-3">
      Skip to main content
    </a>
    <div class="container">
      <div class="row align-items-center">
        <div class="col-md-12 col-lg-6">
          <router-link to="/" class="navbar-brand">
            <img :src="headerIcon" alt="Bioenergy.org logo" width="66" height="72" class="d-inline-block align-text-bottom">
            Bioenergy.org
          </router-link>
        </div>        
        <nav class="col-12 col-lg-6 mt-2 text-end">
            <router-link :to="{ name: 'datasetSearch'}" class="text-muted me-3 py-3">
              Search
            </router-link>
            <router-link :to="{ name: 'integrations'}" class="text-muted me-3 py-3">
              Use Cases
            </router-link>
            <router-link :to="{ name: 'contact'}" class="text-muted me-3 py-3">
              Contact
            </router-link>
            <router-link :to="{ name: 'about'}" class="text-muted me-3 py-3">
              About Us
            </router-link>
            <a :href="docs_link" class="text-muted me-3 py-3">
              API Docs
            </a>
            <router-link :to="{ name: 'mcpDocs'}" class="text-muted me-3 py-3">
              MCP Docs
            </router-link>
        </nav>
      </div>
    </div>
  </header>
</template>

<style scoped>
.dropdown-menu {
  display: none;
  position: absolute;
  z-index: 1000;
  width: 100%;
  max-width: 500px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  border-radius: 0.5rem;
}

.dropdown-menu.show {
  display: block;
}

textarea {
  resize: none;
}

/* Prevent dropdown from being too narrow */
.dropdown-menu {
  min-width: 400px;
}

/* Style for form elements in dropdown */
.dropdown-menu .form-label {
  margin-bottom: 0.25rem;
}

.dropdown-menu .form-control,
.dropdown-menu .form-select {
  font-size: 0.875rem;
}

/* Gap utility for older Bootstrap versions */
.gap-2 > * + * {
  margin-left: 0.5rem;
}

@media (max-width: 576px) {
  .dropdown-menu {
    min-width: 300px;
  }
  
  .gap-2 {
    flex-direction: column;
  }
  
  .gap-2 > * + * {
    margin-left: 0;
    margin-top: 0.5rem;
  }
}
</style>
