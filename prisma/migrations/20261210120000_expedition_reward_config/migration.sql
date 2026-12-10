-- CreateTable
CREATE TABLE `ExpeditionRewardConfig` (
    `activity` VARCHAR(16) NOT NULL,
    `findPerLevel` DOUBLE NOT NULL,
    `findPerLuck` DOUBLE NOT NULL,
    `findPerEfficiency` DOUBLE NOT NULL,
    `findMinPercent` DOUBLE NOT NULL,
    `findMaxPercent` DOUBLE NOT NULL,
    `quantityPerLevel` DOUBLE NOT NULL,
    `quantityPerLuck` DOUBLE NOT NULL,
    `quantityPerEfficiency` DOUBLE NOT NULL,
    `quantityMaxPercent` DOUBLE NOT NULL,
    `maxFindChancePercent` DOUBLE NOT NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`activity`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
