-- CreateTable
CREATE TABLE `MarketConfig` (
    `id` INTEGER NOT NULL DEFAULT 1,
    `taxRate` DOUBLE NOT NULL DEFAULT 0.12,
    `maxListings` INTEGER NOT NULL DEFAULT 20,
    `listingDays` INTEGER NOT NULL DEFAULT 7,
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Listings never expired before; give the ones already up a full window instead of expiring them all at once.
UPDATE `UserItem` SET `listedAt` = CURRENT_TIMESTAMP(3) WHERE `status` = 'LISTED';
