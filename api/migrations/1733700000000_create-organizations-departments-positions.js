exports.shorthands = undefined;

exports.up = (pgm) => {
  pgm.createTable('organizations', {
    id: 'id',
    name: { type: 'varchar(255)', notNull: true },
    comment: { type: 'text' },
    deleted_at: { type: 'timestamptz' },
  });

  pgm.createTable('departments', {
    id: 'id',
    organization_id: {
      type: 'integer',
      notNull: true,
      references: 'organizations',
      onDelete: 'RESTRICT',
    },
    parent_id: { type: 'integer', references: 'departments', onDelete: 'RESTRICT' },
    name: { type: 'varchar(255)', notNull: true },
    comment: { type: 'text' },
    deleted_at: { type: 'timestamptz' },
  });
  pgm.createIndex('departments', 'organization_id');
  pgm.createIndex('departments', 'parent_id');

  pgm.createTable('positions', {
    id: 'id',
    name: { type: 'varchar(255)', notNull: true },
    deleted_at: { type: 'timestamptz' },
  });
};

exports.down = (pgm) => {
  pgm.dropTable('positions');
  pgm.dropTable('departments');
  pgm.dropTable('organizations');
};
