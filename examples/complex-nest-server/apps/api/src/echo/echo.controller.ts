import { Body, Controller, Post } from '@nestjs/common';
import {
  echoRequestSchema,
  echoResponseSchema,
  type EchoRequest,
  type EchoResponse,
} from '@reference/contracts';

@Controller('example')
export class EchoController {
  @Post('echo')
  echo(@Body({ schema: echoRequestSchema }) input: EchoRequest): EchoResponse {
    return echoResponseSchema.parse({ message: input.message });
  }
}
