'use client'

import { useSession, signOut } from 'next-auth/react'
import { Menu, Transition } from '@headlessui/react'
import { Fragment } from 'react'
import { ChevronDownIcon, UserCircleIcon } from '@heroicons/react/24/outline'

export default function Header({ title }: { title?: string }) {
  const { data: session } = useSession()

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
      <h1 className="text-xl font-semibold text-gray-800 ml-8 lg:ml-0">
        {title || 'Dashboard'}
      </h1>

      <Menu as="div" className="relative">
        <Menu.Button className="flex items-center gap-2 text-sm text-gray-700 hover:text-gray-900">
          <UserCircleIcon className="w-8 h-8 text-gray-400" />
          <span className="hidden sm:block">{session?.user?.name || session?.user?.email}</span>
          <ChevronDownIcon className="w-4 h-4" />
        </Menu.Button>

        <Transition
          as={Fragment}
          enter="transition ease-out duration-100"
          enterFrom="transform opacity-0 scale-95"
          enterTo="transform opacity-100 scale-100"
          leave="transition ease-in duration-75"
          leaveFrom="transform opacity-100 scale-100"
          leaveTo="transform opacity-0 scale-95"
        >
          <Menu.Items className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
            <Menu.Item>
              {({ active }) => (
                <button
                  onClick={() => signOut({ callbackUrl: '/login' })}
                  className={`w-full text-left px-4 py-2 text-sm ${
                    active ? 'bg-gray-50 text-gray-900' : 'text-gray-700'
                  }`}
                >
                  Sign out
                </button>
              )}
            </Menu.Item>
          </Menu.Items>
        </Transition>
      </Menu>
    </header>
  )
}