<script setup>
import CrudPage from '../components/CrudPage.vue';

const columns = [
  { name: 'name', label: 'Наименование', align: 'left', field: 'name', sortable: true },
  { name: 'comment', label: 'Комментарий', align: 'left', field: 'comment' },
];
const fields = [
  { name: 'name', label: 'Наименование', type: 'text', required: true },
  { name: 'comment', label: 'Комментарий', type: 'textarea' },
];
</script>

<template>
  <CrudPage title="Организации" endpoint="/organizations" item-name="организация" :columns="columns" :fields="fields" />
</template>
