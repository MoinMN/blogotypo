"use client";

import Image from "next/image";
import Link from "next/link";
import Form from "react-bootstrap/Form";
import { formatDateForAdmin } from "@components/FormatDate";
import { BanBadge, VerifiedBadge } from "./UserBadges";

const UserRow = ({ user, serial, isSelectionMode, isSelected, onSelect }) => (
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
          onChange={() => onSelect(user._id)}
        />
      ) : (
        serial
      )}
    </td>

    <td className="px-3 py-2 !bg-transparent">
      <Image
        src={user?.image}
        width={52}
        height={52}
        alt="User"
        className="w-[52px] h-[52px] min-w-[52px] min-h-[52px] shrink-0 rounded-xl object-cover border border-gray-200 dark:border-gray-100/[0.08]"
      />
    </td>

    <td className="px-3 py-2 !bg-transparent !text-gray-800 dark:!text-gray-100">
      <div className="font-medium">{user?.name}</div>
    </td>

    <td className="px-3 py-2 !bg-transparent">
      <Link
        href={`mailto:${user?.email}`}
        target="_blank"
        className="no-underline text-indigo-600 dark:text-indigo-300 hover:underline text-sm"
      >
        {user?.email}
      </Link>
    </td>

    <td className="px-3 py-2 capitalize !bg-transparent !text-gray-700 dark:!text-gray-300">
      {user?.provider}
    </td>

    <td className="px-3 py-2 !bg-transparent">
      <VerifiedBadge verified={user?.top_creator} />
    </td>

    <td className="px-3 py-2 !bg-transparent">
      <BanBadge user={user} />
    </td>

    <td className="px-3 py-2 whitespace-nowrap !bg-transparent !text-gray-700 dark:!text-gray-300">
      {formatDateForAdmin(user?.createdAt)}
    </td>
  </tr>
);

export default UserRow;