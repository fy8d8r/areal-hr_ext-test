<script setup>
import CrudPage from '../components/CrudPage.vue';

const columns = [{ name: 'name', label: 'Наименование', align: 'left', field: 'name', sortable: true }];
const fields = [{ name: 'name', label: 'Наименование', type: 'text', required: true }];
</script>

<template>
  <CrudPage title="Должности" endpoint="/positions" item-name="должность" :columns="columns" :fields="fields" />
</template>
