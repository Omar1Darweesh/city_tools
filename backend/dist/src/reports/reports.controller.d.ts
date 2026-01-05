import { ReportsService } from './reports.service';
export declare class ReportsController {
    private readonly reportsService;
    constructor(reportsService: ReportsService);
    getSalesSummary(startDate?: string, endDate?: string, branchId?: string): Promise<{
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
    getTopProducts(limit?: string, branchId?: string, startDate?: string, endDate?: string): Promise<{
        productId: number;
        productName: string;
        totalQty: number;
        totalRevenue: number;
    }[]>;
    getLowStockProducts(threshold?: string, branchId?: string): Promise<{
        id: number;
        nameEn: string;
        nameAr: string | null;
        code: string;
        barcode: string;
        stock: number;
    }[]>;
    getDashboardMetrics(branchId?: string): Promise<{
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
