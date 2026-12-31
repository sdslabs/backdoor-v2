import React from 'react';
import { Button } from '../ui/button';
import { Table } from '@tanstack/react-table';
import { UserInfo } from '@/lib/types';
import { Input } from '../ui/input';
import { toast } from 'sonner';
import { userStatusMutation } from '@/lib/api/users';
import { getCsvBlob } from 'tanstack-table-export-to-csv';
import { download } from '@/lib/utils';
import { QueryClient, useMutation } from '@tanstack/react-query';
import { getQueryClient } from '@/lib/query-client';

const UserActions = ({ table }: { table: Table<UserInfo> }) => {
  const queryClient: QueryClient = getQueryClient();

  type UserActionType = 'ban' | 'unban';

  const eligible = (action: UserActionType) =>
    table
      .getFilteredSelectedRowModel()
      .rows.filter(
        ({ original: u }) =>
          u.role === 'contestant' &&
          (action === 'ban' ? [0, 2].includes(u.status) : u.status === 1)
      );
  const modifySelectedUsersStatus = async (action: UserActionType) => {
    const selectedRows = table.getFilteredSelectedRowModel().rows;
    const selectedUserIds = selectedRows
      .filter(
        ({ original: u }) =>
          u.role === 'contestant' &&
          (action === 'ban' ? [0, 2].includes(u.status) : u.status === 1)
      )
      .map((rows) => rows.original.id);

    if (selectedUserIds.length === 0) {
      toast.error('No eligible users selected');
      return;
    }
    if (
      !window.confirm(
        (action === 'ban' ? 'Ban ' : 'Unban ') +
          selectedUserIds.length +
          ' accounts? ' +
          eligible(action)
            .map((r) => r.original.username)
            .join(', ') +
          ' · ' +
          (selectedRows.length - selectedUserIds.length) +
          ' ineligible rows skipped. Only filtered selections are affected.'
      )
    )
      return;
    try {
      await mutateUserStatus({ userIds: selectedUserIds, action });
      toast.success(
        `${action === 'ban' ? 'Banned' : 'Unbanned'} users successfully`
      );
    } catch (err) {
      toast.error(`Error ${action === 'ban' ? 'banning' : 'unbanning'} users`);
      return;
    }

    // TODO: fix autoupdate table status
    queryClient.refetchQueries({ queryKey: ['users'] });
    table.resetRowSelection();
  };

  const handleExportToCsv = (): void => {
    const headers = table
      .getHeaderGroups()
      .map((x) => x.headers)
      .flat();

    const rows = table.getFilteredRowModel().rows;

    const csvBlob = getCsvBlob(headers, rows);
    download(csvBlob, 'userData.csv');
  };

  const { mutateAsync: mutateUserStatus, isPending } = useMutation({
    ...userStatusMutation(),
  });

  return (
    <div className="bg-muted rounded-t-lg flex flex-wrap gap-3 items-center justify-between py-3 px-4">
      <h2 className="text-xl">User accounts</h2>
      <div className="flex flex-wrap items-center gap-2 min-w-0">
        <Input
          aria-label="Search by username"
          value={String(table.getColumn('username')?.getFilterValue() ?? '')}
          placeholder="Search by username"
          className="w-full sm:w-64"
          onChange={(e) => {
            table.getColumn('username')?.setFilterValue(e.target.value);
          }}
        />
        <button
          className="underline"
          onClick={() => table.resetColumnFilters()}
        >
          Clear search
        </button>
        <span role="status">
          {table.getFilteredRowModel().rows.length} users ·{' '}
          {table.getFilteredSelectedRowModel().rows.length} selected in view
        </span>
        <div className="flex flex-wrap gap-1">
          <Button
            disabled={isPending || !eligible('ban').length}
            variant={'destructive'}
            onClick={() => {
              modifySelectedUsersStatus('ban');
            }}
          >
            Ban ({eligible('ban').length})
          </Button>
          <Button
            disabled={isPending || !eligible('unban').length}
            variant={'default'}
            onClick={() => modifySelectedUsersStatus('unban')}
          >
            Unban ({eligible('unban').length})
          </Button>
        </div>
        <Button onClick={() => handleExportToCsv()}>
          Export filtered CSV ({table.getFilteredRowModel().rows.length})
        </Button>
      </div>
    </div>
  );
};

export default UserActions;
