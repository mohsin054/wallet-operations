import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { DashboardSummaryResponseDto } from './dto/dashboard-summary-response.dto';

@ApiTags('Dashboard')
@Controller('dashboard')
export class DashboardController {
    constructor(private readonly dashboardService: DashboardService) { }

    @Get('summary')
    @ApiOperation({
        summary: 'Get dashboard summary',
    })
    @ApiResponse({
        status: 200,
        description: 'Dashboard summary retrieved successfully. Wrapped as { success, message, data }.',
        type: DashboardSummaryResponseDto,
    })
    getSummary() {
        return this.dashboardService.getSummary();
    }
}
