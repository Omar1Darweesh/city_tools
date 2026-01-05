"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
let ReportsService = class ReportsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getSalesSummary(params) {
        const { startDate, endDate, branchId } = params || {};
        const where = {};
        if (branchId)
            where.branchId = branchId;
        if (startDate || endDate) {
            where.createdAt = {};
            if (startDate)
                where.createdAt.gte = startDate;
            if (endDate)
                where.createdAt.lte = endDate;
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
            netSales: Number(totalSales._sum.total || 0) -
                Number(totalReturns._sum.totalRefund || 0),
            salesByChannel: salesByChannel.map((ch) => ({
                channel: ch.channel || 'NORMAL',
                total: Number(ch._sum.total || 0),
                count: ch._count,
            })),
        };
    }
    async getTopProducts(params) {
        const { limit = 10, branchId, startDate, endDate } = params || {};
        const where = {};
        if (branchId)
            where.salesInvoice = { branchId };
        if (startDate || endDate) {
            where.salesInvoice = {
                ...where.salesInvoice,
                createdAt: {},
            };
            if (startDate)
                where.salesInvoice.createdAt.gte = startDate;
            if (endDate)
                where.salesInvoice.createdAt.lte = endDate;
        }
        const topProducts = await this.prisma.salesLine.groupBy({
            by: ['productId'],
            where,
            _sum: { qty: true, lineTotal: true },
            orderBy: { _sum: { lineTotal: 'desc' } },
            take: limit,
        });
        const productsWithDetails = await Promise.all(topProducts.map(async (item) => {
            const product = await this.prisma.product.findUnique({
                where: { id: item.productId },
            });
            return {
                productId: item.productId,
                productName: product?.nameAr || product?.nameEn || 'Unknown',
                totalQty: item._sum.qty || 0,
                totalRevenue: Number(item._sum.lineTotal || 0),
            };
        }));
        return productsWithDetails;
    }
    async getLowStockProducts(params) {
        const { threshold = 10, branchId } = params || {};
        const where = { active: true };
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
            const stock = product.stockMovements.reduce((sum, mov) => sum + mov.qtyChange, 0);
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
    async getDashboardMetrics(branchId) {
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
};
exports.ReportsService = ReportsService;
exports.ReportsService = ReportsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ReportsService);
//# sourceMappingURL=reports.service.js.map