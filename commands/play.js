
import { InteractionContextType, SlashCommandBuilder } from 'discord.js'
import { Daily, ForgedSet, Player, Stats, Wallet } from '../database/index.js'
import { sendInventoryYDK } from '../functions/decks.js'
import { awardFirstTwelvePacks, awardPacks, awardBox } from '../functions/packs.js'
import emojis from '../static/emojis.json' with { type: "json" } 
const { koolaid, cavebob, blue, scheming } = emojis


export default {
	data: new SlashCommandBuilder()
		.setName('play')
		.setDescription('Play the game! 🎮')
    	.setContexts(InteractionContextType.Guild),
	async execute(interaction) {
        try {
            await interaction.deferReply()
            const player = await Player.findByDiscordId(interaction.member.user.id)
            const walletExists = await Wallet.count({ where: { playerId: player.id }})
            if (walletExists) return await interaction.editReply({ content: `Error: You already began the game!` })
            await Daily.create({ playerId: player.id, playerName: player.name })
            await Stats.create({ 
                playerId: player.id, 
                playerName: player.name, 
                formatName: 'Forged in Chaos', 
                formatId: 197, 
                elo: 400, 
                bestElo: 400, 
                classicElo: 400, 
                seasonalElo: 400, 
                bestSeasonalElo: 400, 
                serverId: '414551319031054346' 
            })

            function daysSince(previousDate) {
                const currentDate = new Date()
                const previousTime = previousDate.getTime()
                const currentTime = currentDate.getTime()
                const differenceInMilliseconds = currentTime - previousTime
                let daysDifference = Math.floor(differenceInMilliseconds / (1000 * 60 * 60 * 24))
                if (daysDifference < 0) daysDifference = 0
                return daysDifference
            }
              
            const previousDate = new Date('2026-12-21 00:01:00+00')
            const days = daysSince(previousDate)
            let starchips = 240 + (30 * (days))
            if (starchips > 600) starchips = 600
            let stardust = 30000 + (800 * (days))
            if (stardust > 50000) stardust = 50000
            await Wallet.create({ playerId: player.id, playerName: player.name, starchips, stardust })

            const set = await ForgedSet.findOne({ where: { code: 'MDW' }})
            // await interaction.editReply({ content: `${player.name} began the game! Please check your DMs for your first 12 packs, then use the command **/inventory** to view your inventory! Also, make sure to read <#1488566625690194075> and check out your **/wallet**!` })
            await interaction.editReply({ content: `${player.name} began the game! ${koolaid} Please check your DMs for your first 12 packs and a YDK file of your starting inventory! ${blue} Also, make sure to read <#1488566625690194075> ${cavebob} and check out your **/wallet**! ${scheming}` })
            await awardFirstTwelvePacks(interaction.channel, interaction.member, set)
            // await awardBox(interaction.channel, interaction.member, set, 24)
            return await sendInventoryYDK(interaction, player)
        } catch (err) {
            console.log(err)
        }
	}
}