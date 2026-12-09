-- AlterTable
ALTER TABLE `CommunityProjectReward` MODIFY `gold` DECIMAL(15, 2) NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE `CommunityProjectStage` MODIFY `rewardGold` DECIMAL(15, 2) NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE `MarketBuyOrder` MODIFY `pricePerItem` DECIMAL(15, 2) NOT NULL,
    MODIFY `reservedGold` DECIMAL(15, 2) NOT NULL;

-- AlterTable
ALTER TABLE `MarketTransaction` MODIFY `unitPrice` DECIMAL(15, 2) NOT NULL,
    MODIFY `grossAmount` DECIMAL(15, 2) NOT NULL,
    MODIFY `taxAmount` DECIMAL(15, 2) NOT NULL,
    MODIFY `netAmount` DECIMAL(15, 2) NOT NULL;

-- AlterTable
ALTER TABLE `NpcOffer` MODIFY `price` DECIMAL(15, 2) NOT NULL;

-- AlterTable
ALTER TABLE `Quest` MODIFY `rewardGold` DECIMAL(15, 2) NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE `SettlementStorage` MODIFY `unlockCost` DECIMAL(15, 2) NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE `User` MODIFY `gold` DECIMAL(15, 2) NOT NULL DEFAULT 0;

