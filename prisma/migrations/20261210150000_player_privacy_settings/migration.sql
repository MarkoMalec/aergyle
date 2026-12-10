-- AlterTable
ALTER TABLE `User` ADD COLUMN `appearOffline` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `showInNearby` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `allowFriendRequests` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `allowProfileComments` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `messagesFriendsOnly` BOOLEAN NOT NULL DEFAULT false;
