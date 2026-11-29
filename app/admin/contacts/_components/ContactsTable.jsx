"use client";

import Table from "react-bootstrap/Table";
import Form from "react-bootstrap/Form";
import ContactRow from "./ContactRow";

const TH =
  "px-3 py-2 !bg-gray-100 dark:!bg-[#0f172a] !text-gray-700 dark:!text-gray-300 font-semibold";

const COLUMNS = [
  { label: "Name" },
  { label: "Email" },
  { label: "Subject" },
  { label: "Message", wide: true },
  { label: "Posted" },
  { label: "Action", center: true },
];

const ContactsTable = ({
  contacts,
  page,
  limit,
  isSelectionMode,
  selectedContacts,
  allSelected,
  onSelect,
  onSelectAll,
  onDelete,
}) => (
  <div className="overflow-hidden rounded-3xl border border-gray-200 dark:border-gray-100/[0.08] bg-gray-100 dark:!bg-[#0f172a]">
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
            <th
              key={col.label}
              className={`${TH} ${col.center ? "text-center" : ""} ${
                col.wide ? "min-w-[320px]" : ""
              }`}
            >
              {col.label}
            </th>
          ))}
        </tr>
      </thead>

      <tbody className="!bg-gray-100 dark:!bg-[#0f172a]">
        {contacts.map((contact, index) => (
          <ContactRow
            key={contact._id}
            contact={contact}
            serial={index + 1 + (page - 1) * limit}
            isSelectionMode={isSelectionMode}
            isSelected={selectedContacts.includes(contact._id)}
            onSelect={onSelect}
            onDelete={onDelete}
          />
        ))}
      </tbody>
    </Table>
  </div>
);

export default ContactsTable;