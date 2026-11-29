"use client";

import Link from "next/link";
import Form from "react-bootstrap/Form";
import { formatDateForAdmin } from "@components/FormatDate";

const ContactRow = ({
  contact,
  serial,
  isSelectionMode,
  isSelected,
  onSelect,
  onDelete,
}) => (
  <tr
    className="
      !bg-gray-100 dark:!bg-[#0f172a]
      border-b border-gray-200 dark:border-gray-100/[0.05]
      hover:!bg-gray-200 dark:hover:!bg-gray-100/[0.04] transition-all
    "
  >
    <td className="px-3 py-2 text-center !bg-transparent !text-gray-700 dark:!text-gray-300">
      {isSelectionMode ? (
        <Form.Check
          type="checkbox"
          checked={isSelected}
          onChange={() => onSelect(contact._id)}
        />
      ) : (
        serial
      )}
    </td>

    <td className="px-3 py-2 !bg-transparent">
      <div className="font-medium !text-gray-800 dark:!text-gray-100">
        {contact?.name}
      </div>
    </td>

    <td className="px-3 py-2 !bg-transparent">
      <Link
        href={`mailto:${contact?.email}`}
        target="_blank"
        className="no-underline text-indigo-600 dark:text-indigo-300 hover:underline text-sm"
      >
        {contact?.email}
      </Link>
    </td>

    <td className="px-3 py-2 !bg-transparent">
      <div className="font-medium !text-gray-800 dark:!text-gray-100">
        {contact?.subject}
      </div>
    </td>

    <td className="px-3 py-2 !bg-transparent">
      <p className="mb-0 line-clamp-3 text-sm !text-gray-600 dark:!text-gray-300">
        {contact?.message}
      </p>
    </td>

    <td className="px-3 py-2 whitespace-nowrap !bg-transparent !text-gray-700 dark:!text-gray-300">
      {formatDateForAdmin(contact?.postedOn)}
    </td>

    <td className="px-3 py-2 !bg-transparent">
      <div className="flex justify-center">
        <button
          onClick={() => onDelete(contact._id)}
          aria-label="Delete contact"
          className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 transition-all"
        >
          <i className="fa-solid fa-trash-can text-sm" />
        </button>
      </div>
    </td>
  </tr>
);

export default ContactRow;