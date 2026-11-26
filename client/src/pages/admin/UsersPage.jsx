import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminApi } from '../../api/endpoints';
import { useListQuery } from '../../hooks/useListQuery';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import StarRating from '../../components/StarRating';
import Icon from '../../components/Icon';
import { RoleBadge } from '../../components/Feedback';
import { formatRating, initials } from '../../utils/format';
import FilterBar from './FilterBar';
import AddUserModal from './AddUserModal';

const FILTERS = [
  { key: 'name', placeholder: 'Filter by name' },
  { key: 'email', placeholder: 'Filter by email' },
  { key: 'address', placeholder: 'Filter by address' },
  {
    key: 'role',
    placeholder: 'All roles',
    type: 'select',
    options: [
      { value: 'ADMIN', label: 'Admin' },
      { value: 'USER', label: 'Normal User' },
      { value: 'OWNER', label: 'Store Owner' },
    ],
  },
];

const COLUMNS = [
  {
    key: 'name',
    label: 'Name',
    sortable: true,
    render: (u) => (
      <span className="name-cell">
        <span className="avatar avatar--sm">{initials(u.name)}</span>
        <span className="cell-strong">{u.name}</span>
      </span>
    ),
  },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'address', label: 'Address', sortable: true, render: (u) => <span className="cell-clip" title={u.address}>{u.address}</span> },
  { key: 'role', label: 'Role', sortable: true, render: (u) => <RoleBadge role={u.role} /> },
  {
    key: 'rating',
    label: 'Store rating',
    sortable: true,
    render: (u) =>
      u.role !== 'OWNER' ? (
        <span className="muted">—</span>
      ) : u.rating === null ? (
        <span className="muted small">No ratings</span>
      ) : (
        <span className="rating-cell">
          <StarRating value={u.rating} size={14} /> {formatRating(u.rating)}
        </span>
      ),
  },
];

export default function UsersPage() {
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);
  const list = useListQuery(adminApi.listUsers, {
    initialFilters: { name: '', email: '', address: '', role: '' },
  });

  return (
    <div className="page">
      <header className="page__header">
        <div>
          <h1>Users</h1>
          <p className="page__sub">Every account on the platform. Select a row to see its details.</p>
        </div>
        <button type="button" className="btn btn--primary" onClick={() => setAdding(true)}>
          <Icon name="plus" size={16} /> Add user
        </button>
      </header>

      <div className="card card--flush">
        <FilterBar fields={FILTERS} values={list.filters} onChange={list.updateFilter} onReset={list.resetFilters} hasFilters={list.hasFilters} />
        <DataTable
          columns={COLUMNS}
          rows={list.rows}
          sort={list.sort}
          onSort={list.toggleSort}
          loading={list.loading}
          error={list.error}
          emptyTitle="No users found"
          emptyText={list.hasFilters ? 'Try different filters.' : undefined}
          onRowClick={(u) => navigate(`/admin/users/${u.id}`)}
        />
        <Pagination meta={list.meta} onPageChange={list.setPage} />
      </div>

      <AddUserModal open={adding} onClose={() => setAdding(false)} onCreated={list.reload} />
    </div>
  );
}
