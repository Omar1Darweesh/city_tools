import { PrismaService } from '../prisma.service';
export declare class ReportsService {
    private prisma;
    constructor(prisma: PrismaService);
    getSalesSummary(params?: {
        startDate?: Date;
        endDate?: Date;
        branchId?: number;
    }): Promise<{
        totalSales: number;
        totalTax: number;
        totalCommission: number;
        salesCount: number;
        totalReturns: number;
        returnsCount: number;
        netSales: number;
        salesByChannel: {
            channel: string;
            total: number;
            count: number;
        }[];
    }>;
    getTopProducts(params?: {
        limit?: number;
        branchId?: number;
        startDate?: Date;
        endDate?: Date;
    }): Promise<{
        productId: number;
        productName: string;
        totalQty: number;
        totalRevenue: number;
    }[]>;
    getLowStockProducts(params?: {
        threshold?: number;
        branchId?: number;
    }): Promise<{
        id: number;
        nameEn: string;
        nameAr: string | null;
        code: string;
        barcode: string;
        stock: number;
    }[]>;
    getDashboardMetrics(branchId?: number): Promise<{
        todaySales: number;
        todayOrdersCount: number;
        totalProducts: number;
        lowStockCount: number;
        lowStockProducts: {
            id: number;
            nameEn: string;
            nameAr: string | null;
            code: string;
            barcode: string;
            stock: number;
        }[];
    }>;
}
