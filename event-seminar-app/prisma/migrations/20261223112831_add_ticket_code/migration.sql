-- AlterTable
ALTER TABLE `registrations` ADD COLUMN `ticketCode` VARCHAR(32) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX `registrations_ticketCode_key` ON `registrations`(`ticketCode`);
