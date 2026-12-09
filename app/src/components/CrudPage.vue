<script setup>
import { computed, onMounted, ref } from 'vue';
import { useQuasar } from 'quasar';
import { api } from '../api';

const props = defineProps({
  title: { type: String, required: true },
  endpoint: { type: String, required: true },
  columns: { type: Array, required: true },
  fields: { type: Array, required: true },
  itemName: { type: String, required: true },
});
const emit = defineEmits(['loaded']);

const $q = useQuasar();
const rows = ref([]);
const loading = ref(false);
const filter = ref('');
const showDeleted = ref(false);
const dialog = ref(false);
const saving = ref(false);
const form = ref({});

const tableColumns = computed(() => [
  ...props.columns,
  {
    name: 'status',
    label: 'Статус',
    align: 'left',
    field: (row) => (row.deleted_at ? 'Удалено' : 'Активно'),
  },
  { name: 'actions', label: '', align: 'right' },
]);

const isEdit = computed(() => form.value.id !== undefined);

function notifyError(error) {
  $q.notify({ type: 'negative', message: error.message });
}

async function load() {
  loading.value = true;
  try {
    rows.value = await api.get(`${props.endpoint}?include_deleted=${showDeleted.value}`);
    emit('loaded', rows.value);
  } catch (error) {
    notifyError(error);
  } finally {
    loading.value = false;
  }
}

function emptyForm() {
  return Object.fromEntries(props.fields.map((field) => [field.name, field.type === 'select' ? null : '']));
}

function openCreate() {
  form.value = emptyForm();
  dialog.value = true;
}

function openEdit(row) {
  form.value = { ...emptyForm(), ...Object.fromEntries(props.fields.map((f) => [f.name, row[f.name] ?? (f.type === 'select' ? null : '')])), id: row.id };
  dialog.value = true;
}

function optionsOf(field) {
  return typeof field.options === 'function' ? field.options(form.value) : field.options;
}

function onSelectChange(field) {
  (field.resets || []).forEach((name) => {
    form.value[name] = null;
  });
}

async function save() {
  saving.value = true;
  const { id, ...body } = form.value;
  try {
    if (isEdit.value) {
      await api.put(`${props.endpoint}/${id}`, body);
    } else {
      await api.post(props.endpoint, body);
    }
    dialog.value = false;
    $q.notify({ type: 'positive', message: 'Сохранено' });
    await load();
  } catch (error) {
    notifyError(error);
  } finally {
    saving.value = false;
  }
}

function confirmRemove(row) {
  $q.dialog({
    title: 'Удаление',
    message: `Удалить: ${row.name}?`,
    cancel: { label: 'Отмена', flat: true },
    ok: { label: 'Удалить', color: 'negative' },
    persistent: true,
  }).onOk(async () => {
    try {
      await api.delete(`${props.endpoint}/${row.id}`);
      $q.notify({ type: 'positive', message: 'Удалено' });
      await load();
    } catch (error) {
      notifyError(error);
    }
  });
}

const rowClass = (row) => (row.deleted_at ? 'text-grey' : '');

onMounted(load);
</script>

<template>
  <div class="q-pa-md">
    <q-table
      flat
      bordered
      :title="title"
      :rows="rows"
      :columns="tableColumns"
      row-key="id"
      :loading="loading"
      :filter="filter"
      :table-row-class-fn="rowClass"
      :rows-per-page-options="[10, 20, 50]"
      no-data-label="Нет данных"
    >
      <template #top-right>
        <q-toggle v-model="showDeleted" label="Показывать удалённые" class="q-mr-md" @update:model-value="load" />
        <q-input v-model="filter" dense outlined placeholder="Поиск">
          <template #append><q-icon name="search" /></template>
        </q-input>
        <q-btn color="primary" icon="add" label="Добавить" class="q-ml-md" @click="openCreate" />
      </template>
      <template #body-cell-actions="cell">
        <q-td :props="cell" auto-width>
          <template v-if="!cell.row.deleted_at">
            <q-btn flat round dense icon="edit" @click="openEdit(cell.row)" />
            <q-btn flat round dense icon="delete" color="negative" @click="confirmRemove(cell.row)" />
          </template>
        </q-td>
      </template>
    </q-table>

    <q-dialog v-model="dialog" persistent>
      <q-card style="min-width: 420px">
        <q-form @submit="save">
          <q-card-section class="text-h6">
            {{ isEdit ? `Редактирование: ${itemName}` : `Создание: ${itemName}` }}
          </q-card-section>
          <q-card-section class="q-gutter-md">
            <template v-for="field in fields" :key="field.name">
              <q-select
                v-if="field.type === 'select'"
                v-model="form[field.name]"
                :label="field.label"
                :options="optionsOf(field)"
                :clearable="!field.required"
                :rules="field.required ? [(v) => v !== null || 'Обязательное поле'] : []"
                emit-value
                map-options
                outlined
                @update:model-value="onSelectChange(field)"
              />
              <q-input
                v-else
                v-model="form[field.name]"
                :label="field.label"
                :type="field.type === 'textarea' ? 'textarea' : 'text'"
                :rules="field.required ? [(v) => !!(v && v.trim()) || 'Обязательное поле'] : []"
                outlined
              />
            </template>
          </q-card-section>
          <q-card-actions align="right">
            <q-btn flat label="Отмена" @click="dialog = false" />
            <q-btn type="submit" color="primary" label="Сохранить" :loading="saving" />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>
  </div>
</template>
