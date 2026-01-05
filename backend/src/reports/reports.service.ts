import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class ReportsService {
    constructor(private prisma: PrismaService) { }

    async getSalesSummary(params?: {
        startDate?: Date;
        endDate?: Date;
        branchId?: number;
    }) {
        const { startDate, endDate, branchId } = params || {};
        const where: any = {};

        if (branchId) where.branchId = branchId;
        if (startDate || endDate) {
            where.createdAt = {};
            if (startDate) where.createdAt.gte = startDate;
            if (endDate) where.createdAt.lte = endDate;
        }

        const [totalSales, salesByChannel, totalReturns] = await Promise.all([
            this.prisma.salesInvoice.aggregate({
                where,
                _sum: { total: true, totalTax: true, platformCommission: true },
                _count: true,
            }),
            this.prisma.salesInvoice.groupBy({
                by: ['channel'],
                where,
                _sum: { total: true },
                _count: true,
            }),
            this.prisma.salesReturn.aggregate({
                where: branchId ? { branchId } : {},
                _sum: { totalRefund: true },
                _count: true,
            }),
        ]);

        return {
            totalSales: Number(totalSales._sum.total || 0),
            totalTax: Number(totalSales._sum.totalTax || 0),
            totalCommission: Number(totalSales._sum.platformCommission || 0),
            salesCount: totalSales._count,
            totalReturns: Number(totalReturns._sum.totalRefund || 0),
            returnsCount: totalReturns._count,
            netSales:
                Number(totalSales._sum.total || 0) -
                Number(totalReturns._sum.totalRefund || 0),
            salesByChannel: salesByChannel.map((ch) => ({
                channel: ch.channel || 'NORMAL',
                total: Number(ch._sum.total || 0),
                count: ch._count,
            })),
        };
    }

    async getTopProducts(params?: {
        limit?: number;
        branchId?: number;
        startDate?: Date;
        endDate?: Date;
    }) {
        const { limit = 10, branchId, startDate, endDate } = params || {};

        const where: any = {};
        if (branchId) where.salesInvoice = { branchId };
        if (startDate || endDate) {
            where.salesInvoice = {
                ...where.salesInvoice,
                createdAt: {},
            };
            if (startDate) where.salesInvoice.createdAt.gte = startDate;
            if (endDate) where.salesInvoice.createdAt.lte = endDate;
        }

        const topProducts = await this.prisma.salesLine.groupBy({
            by: ['productId'],
            where,
            _sum: { qty: true, lineTotal: true },
            orderBy: { _sum: { lineTotal: 'desc' } },
            take: limit,
        });

        const productsWithDetails = await Promise.all(
            topProducts.map(async (item) => {
                const product = await this.prisma.product.findUnique({
                    where: { id: item.productId },
                });
                return {
                    productId: item.productId,
                    productName: product?.nameAr || product?.nameEn || 'Unknown',
                    totalQty: item._sum.qty || 0,
                    totalRevenue: Number(item._sum.lineTotal || 0),
                };
            }),
        );

        return productsWithDetails;
    }

    async getLowStockProducts(params?: { threshold?: number; branchId?: number }) {
        const { threshold = 10, branchId } = params || {};

        const where: any = { active: true };
        if (branchId) {
            where.stockMovements = {
                some: {
                    stockLocation: { branchId },
                },
            };
        }

        const products = await this.prisma.product.findMany({
            where,
            include: {
                stockMovements: {
                    where: branchId
                        ? { stockLocation: { branchId } }
                        : undefined,
                },
            },
        });

        const lowStockProducts = products
            .map((product) => {
                const stock = product.stockMovements.reduce(
                    (sum, mov) => sum + mov.qtyChange,
                    0,
                );
                return {
                    id: product.id,
                    nameEn: product.nameEn,
                    nameAr: product.nameAr,
                    code: product.code,
                    barcode: product.barcode,
                    stock,
                };
            })
            .filter((p) => p.stock < threshold)
            .sort((a, b) => a.stock - b.stock);

        return lowStockProducts;
    }

    async getDashboardMetrics(branchId?: number) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const where = branchId ? { branchId } : {};

        const [todaySales, totalProducts, lowStock] = await Promise.all([
            this.getSalesSummary({
                startDate: today,
                endDate: tomorrow,
                branchId,
            }),
            this.prisma.product.count({ where: { active: true } }),
            this.getLowStockProducts({ threshold: 10, branchId }),
        ]);

        return {
            todaySales: todaySales.totalSales,
            todayOrdersCount: todaySales.salesCount,
            totalProducts,
            lowStockCount: lowStock.length,
            lowStockProducts: lowStock.slice(0, 5),
        };
    }
}
