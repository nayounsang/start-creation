"use client"

import { toast } from "sonner"

import { Button } from "@/shared/ui/button"

export function ConnectionCheck() {
  return (
    <Button
      className="w-fit"
      onClick={() => toast.success("기본 UI가 연결됐어요.")}
    >
      연결 확인
    </Button>
  )
}
