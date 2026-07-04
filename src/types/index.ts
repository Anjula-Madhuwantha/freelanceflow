export type { Client, ClientStatus, Platform } from '@prisma/client'
export type { Project, ProjectStatus, Priority } from '@prisma/client'
export type { Proposal, ProposalStatus } from '@prisma/client'
export type { Invoice, InvoiceStatus, InvoiceItem } from '@prisma/client'
export type { Payment, PaymentMethod } from '@prisma/client'
export type { Task, TaskStatus } from '@prisma/client'

export interface DashboardStats {
  totalClients: number
  activeProjects: number
  pendingInvoices: number
  totalRevenue: number
  monthlyRevenue: number
  overdueInvoices: number
}

export interface ApiResponse<T> {
  data?: T
  error?: string
  message?: string
}