"use client";

import { Button } from "@heroui/react";
import Link from "next/link";

const NotFoundPage = () => {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center">
            <div className="text-8xl font-bold text-gray-300">404</div>

            <h1 className="text-3xl font-bold tracking-tight">Страница не найдена</h1>

            <div className="pt-6">
                <Link href="/">
                    <Button>Вернуться на главную</Button>
                </Link>
            </div>
        </div>
    );
};

export default NotFoundPage;
