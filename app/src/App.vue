<script setup>
import { useRouter } from 'vue-router';

const router = useRouter();
const links = router.getRoutes().filter((route) => route.meta.title);
</script>

<template>
  <q-layout view="hHh lpR fFf">
    <q-header elevated>
      <q-toolbar>
        <q-toolbar-title>Кадровый учёт</q-toolbar-title>
      </q-toolbar>
      <q-tabs align="left" shrink>
        <q-route-tab v-for="link in links" :key="link.path" :to="link.path" :label="link.meta.title" />
      </q-tabs>
    </q-header>
    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>
