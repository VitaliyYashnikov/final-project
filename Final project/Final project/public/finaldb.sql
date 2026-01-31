-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Хост: 127.0.0.1
-- Время создания: Янв 31 2026 г., 16:13
-- Версия сервера: 10.4.32-MariaDB
-- Версия PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- База данных: `finaldb`
--

-- --------------------------------------------------------

--
-- Структура таблицы `constraints`
--

CREATE TABLE `constraints` (
  `constraintId` int(12) NOT NULL,
  `nonWorkingDay` int(11) NOT NULL,
  `nonWorkingTimeStart` time NOT NULL,
  `nonWorkingTimeEnd` time NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Структура таблицы `invoices`
--

CREATE TABLE `invoices` (
  `invoiceNumber` int(11) NOT NULL,
  `vatNumber` int(11) NOT NULL,
  `clientId` int(11) NOT NULL,
  `workerId` int(11) NOT NULL,
  `discount` int(11) NOT NULL DEFAULT 0,
  `creationDate` date NOT NULL,
  `creationTime` time NOT NULL,
  `totalAmount` int(11) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Структура таблицы `meetings`
--

CREATE TABLE `meetings` (
  `meetingId` int(11) NOT NULL,
  `clientId` int(11) NOT NULL,
  `workerId` int(11) NOT NULL,
  `meetingDate` date NOT NULL,
  `startTime` time NOT NULL,
  `endTime` time NOT NULL,
  `status` enum('planned','done','canceled') NOT NULL DEFAULT 'planned',
  `serviceId` int(35) DEFAULT NULL,
  `createdAt` timestamp NOT NULL DEFAULT current_timestamp()
) ;

-- --------------------------------------------------------

--
-- Структура таблицы `services`
--

CREATE TABLE `services` (
  `serviceId` int(35) NOT NULL,
  `serviceName` varchar(50) NOT NULL,
  `duration` int(32) NOT NULL,
  `price` int(32) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Структура таблицы `users`
--

CREATE TABLE `users` (
  `id` int(120) NOT NULL,
  `username` varchar(32) CHARACTER SET utf8 COLLATE utf8_general_ci NOT NULL,
  `fullName` varchar(50) CHARACTER SET utf8 COLLATE utf8_general_ci NOT NULL,
  `phoneNumber` int(9) NOT NULL,
  `email` varchar(50) CHARACTER SET utf8 COLLATE utf8_general_ci NOT NULL,
  `userType` enum('admin','worker','client') CHARACTER SET utf8 COLLATE utf8_general_ci NOT NULL DEFAULT 'client',
  `password` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Дамп данных таблицы `users`
--
-- No initial data - users will be registered through the application

--
-- Дамп данных таблицы `services`
--

INSERT INTO `services` (`serviceId`, `serviceName`, `duration`, `price`) VALUES
(1, 'Haircut', 30, 150),
(2, 'Hair Coloring', 90, 350),
(3, 'Manicure', 45, 100),
(4, 'Pedicure', 60, 120),
(5, 'Facial Treatment', 60, 200),
(6, 'Massage', 90, 400);

--
-- Дамп данных таблицы `meetings`
--

INSERT INTO `meetings` (`meetingId`, `clientId`, `workerId`, `meetingDate`, `startTime`, `endTime`, `status`, `notes`) VALUES
(1, 3, 2, '2026-02-01', '10:00:00', '11:00:00', 'planned', 'Haircut appointment'),
(2, 4, 2, '2026-02-01', '14:00:00', '15:30:00', 'planned', 'Hair coloring'),
(3, 6, 5, '2026-02-02', '09:00:00', '10:00:00', 'done', 'Facial treatment completed'),
(4, 3, 5, '2026-02-03', '11:00:00', '12:00:00', 'planned', 'Massage session'),
(5, 4, 2, '2026-02-04', '13:00:00', '14:00:00', 'canceled', 'Client rescheduled');

--
-- Дамп данных таблицы `invoices`
--

INSERT INTO `invoices` (`invoiceNumber`, `vatNumber`, `clientId`, `workerId`, `discount`, `creationDate`, `creationTime`, `totalAmount`) VALUES
(1, 123456789, 3, 2, 0, '2026-01-15', '10:30:00', 150),
(2, 123456789, 4, 2, 10, '2026-01-16', '14:45:00', 315),
(3, 123456789, 6, 5, 0, '2026-01-17', '09:15:00', 200),
(4, 123456789, 3, 5, 5, '2026-01-18', '11:20:00', 380),
(5, 123456789, 4, 2, 0, '2026-01-20', '13:10:00', 100);

--
-- Дамп данных таблицы `constraints`
--

INSERT INTO `constraints` (`constraintId`, `nonWorkingDay`, `nonWorkingTimeStart`, `nonWorkingTimeEnd`) VALUES
(1, 6, '00:00:00', '23:59:59'),
(2, 7, '00:00:00', '23:59:59'),
(3, 1, '18:00:00', '23:59:59'),
(4, 2, '18:00:00', '23:59:59'),
(5, 3, '18:00:00', '23:59:59');

--
-- Индексы сохранённых таблиц
--

--
-- Индексы таблицы `constraints`
--
ALTER TABLE `constraints`
  ADD PRIMARY KEY (`constraintId`);

--
-- Индексы таблицы `invoices`
--
ALTER TABLE `invoices`
  ADD PRIMARY KEY (`invoiceNumber`),
  ADD KEY `fk_inv_client` (`clientId`),
  ADD KEY `fk_inv_worker` (`workerId`);

--
-- Индексы таблицы `meetings`
--
ALTER TABLE `meetings`
  ADD PRIMARY KEY (`meetingId`),
  ADD KEY `fk_meet_client` (`clientId`),
  ADD KEY `fk_meet_worker` (`workerId`);

--
-- Индексы таблицы `services`
--
ALTER TABLE `services`
  ADD PRIMARY KEY (`serviceId`);

--
-- Индексы таблицы `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`,`username`);

--
-- AUTO_INCREMENT для сохранённых таблиц
--

--
-- AUTO_INCREMENT для таблицы `constraints`
--
ALTER TABLE `constraints`
  MODIFY `constraintId` int(12) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT для таблицы `invoices`
--
ALTER TABLE `invoices`
  MODIFY `invoiceNumber` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT для таблицы `meetings`
--
ALTER TABLE `meetings`
  MODIFY `meetingId` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT для таблицы `services`
--
ALTER TABLE `services`
  MODIFY `serviceId` int(35) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT для таблицы `users`
--
ALTER TABLE `users`
  MODIFY `id` int(120) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

--
-- Ограничения внешнего ключа сохраненных таблиц
--

--
-- Ограничения внешнего ключа таблицы `invoices`
--
ALTER TABLE `invoices`
  ADD CONSTRAINT `fk_inv_client` FOREIGN KEY (`clientId`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `fk_inv_worker` FOREIGN KEY (`workerId`) REFERENCES `users` (`id`);

--
-- Ограничения внешнего ключа таблицы `meetings`
--
ALTER TABLE `meetings`
  ADD CONSTRAINT `fk_meet_client` FOREIGN KEY (`clientId`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `fk_meet_worker` FOREIGN KEY (`workerId`) REFERENCES `users` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
