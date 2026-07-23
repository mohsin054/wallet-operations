import { Controller, Get, Query } from '@nestjs/common';
import {
    ApiOperation,
    ApiQuery,
    ApiResponse,
    ApiTags,
} from '@nestjs/swagger';
import { ReportsService } from './reports.service';
import { DailySummaryQueryDto } from './dto/daily-summary-query.dto';
import { DailySummaryResponseDto } from './dto/daily-summary-response.dto';

@ApiTags('Reports')
@Controller('reports')
export class ReportsController {
    constructor(private readonly reportsService: ReportsService) { }

    @Get('daily-summary')
    @ApiOperation({
        summary: 'Get daily summary report',
    })
    @ApiQuery({
        name: 'date',
        required: false,
        example: '2026-07-23',
        description: 'YYYY-MM-DD. Defaults to local today.',
    })
    @ApiResponse({
        status: 200,
        description: 'Daily summary retrieved successfully. Wrapped as { success, message, data }.',
        type: DailySummaryResponseDto,
    })
    @ApiResponse({
        status: 400,
        description: 'Invalid date format',
    })
    getDailySummary(@Query() query: DailySummaryQueryDto) {
        return this.reportsService.getDailySummary(query);
    }
}
