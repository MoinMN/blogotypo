"use client";

import Table from "react-bootstrap/Table";
import Form from "react-bootstrap/Form";
import UserRow from "./UserRow";

const TH =
  "px-3 py-2 !bg-gray-100 dark:!bg-[#0f172a] !text-gray-700 dark:!text-gray-300 font-semibold";

const COLUMNS = ["Profile", "Name", "Email", "Provider", "Verified", "Banned", "Created"];

const UsersTable = ({
  users,
  page,
  limit,
  loading,
  isSelectionMode,
  selectedUsers,
  allSelected,
  onSelect,
  onSelectAll,
}) => (
  <div
    className={`
      overflow-hidden rounded-3xl transition-opacity
      border border-gray-200 dark:border-gray-100/[0.08]
      bg-gray-100 dark:!bg-[#0f172a]
      ${loading ? "opacity-60 pointer-events-none" : ""}
    `}
  >
    <Table
      responsive="xl"
      hover
      className="mb-0 align-middle text-sm !bg-transparent text-gray-700 dark:text-gray-200"
    >
      <thead className="!bg-gray-100 dark:!bg-[#0f172a] border-b border-gray-200 dark:border-gray-100/[0.06]">
        <tr className="!bg-gray-100 dark:!bg-[#0f172a]">
          <th className={`${TH} text-center`}>
            {isSelectionMode ? (
              <Form.Check
                type="checkbox"
                onChange={onSelectAll}
                checked={allSelected}
              />
            ) : (
              "Sr"
            )}
          </th>

          {COLUMNS.map((col) => (
            <th key={col} className={TH}>
              {col}
            </th>
          ))}
        </tr>
      </thead>

      <tbody className="!bg-gray-100 dark:!bg-[#0f172a]">
        {users.map((user, index) => (
          <UserRow
            key={user._id}
            user={user}
            serial={index + 1 + (page - 1) * limit}
            isSelectionMode={isSelectionMode}
            isSelected={selectedUsers.includes(user._id)}
            onSelect={onSelect}
          />
        ))}
      </tbody>
    </Table>
  </div>
);

export default UsersTable;