"use client";

import * as React from "react";
import Image from "next/image";
import { Sidebar, SidebarHeader, SidebarContent, SidebarFooter, SidebarRail } from "@/components/ui/sidebar";
import { NavMain } from "@/components/Journal/nav-main-journal";
import { NavUser } from "@/components/ui/nav-user";
import Link from "next/link";

export function AppSidebarJournal({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar {...props}>
      <SidebarHeader>
        <div className="w-full flex justify-center items-center">
          <Link href={"/"} className="w-full flex justify-center items-center py-4">
            <Image src="/images/logo.png" alt="Logo" width={200} height={200} className="w-[50%] rounded-lg"/>
          </Link>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <NavMain />
      </SidebarContent>

      <SidebarFooter>
        <NavUser />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}