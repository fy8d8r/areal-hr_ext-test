<script setup>
import { onMounted, ref } from 'vue';
import CrudPage from '../components/CrudPage.vue';
import { api } from '../api';

const organizations = ref([]);
const departments = ref([]);

const columns = [
  { name: 'name', label: 'Наименование', align: 'left', field: 'name', sortable: true },
  { name: 'organization', label: 'Организация', align: 'left', field: 'organization_name', sortable: true },
  { name: 'parent', label: 'Родительский отдел', align: 'left', field: 'parent_name' },
  { name: 'comment', label: 'Комментарий', align: 'left', field: 'comment' },
];

const fields = [
  {
    name: 'organization_id',
    label: 'Организация',
    type: 'select',
    required: true,
    resets: ['parent_id'],
    options: () => organizations.value.map((item) => ({ label: item.name, value: item.id })),
  },
  {
    name: 'parent_id',
    label: 'Родительский отдел',
    type: 'select',
    options: (form) =>
      departments.value
        .filter((item) => !item.deleted_at && item.organization_id === form.organization_id && item.id !== form.id)
        .map((item) => ({ label: item.name, value: item.id })),
  },
  { name: 'name', label: 'Наименование', type: 'text', required: true },
  { name: 'comment', label: 'Комментарий', type: 'textarea' },
];

async function loadOrganizations() {
  organizations.value = await api.get('/organizations');
}

onMounted(loadOrganizations);
</script>

<template>
  <CrudPage
    title="Отделы"
    endpoint="/departments"
    item-name="отдел"
    :columns="columns"
    :fields="fields"
    @loaded="(rows) => (departments = rows)"
  />
</template>
