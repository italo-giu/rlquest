import type RAPIER_TYPE from "@dimforge/rapier2d-compat";

import type { Level } from "./levels/Level";

import type { AgentAction, AgentPosition } from "./Agent";

import type { Observation } from "./Observation";

import {
    SENSOR_DIRECTIONS,
    SENSOR_RANGE,
    type SensorReading
} from "./Sensors";

const AGENT_HALF_WIDTH = 0.3;
const AGENT_HALF_HEIGHT = 0.5;

const MOVE_SPEED = 5;
const JUMP_SPEED = 7;
const FALL_RESET_Y = -5;

const GRAVITY = -9.8;
const MAX_VERTICAL_SPEED = 10;
const FIXED_DT = 1 / 60;


export class PlatformerWorld {

    private RAPIER: typeof RAPIER_TYPE;

    private world: RAPIER_TYPE.World;

    private level: Level;

    private agentBody: RAPIER_TYPE.RigidBody;

    private agentCollider: RAPIER_TYPE.Collider;

    private characterController: RAPIER_TYPE.KinematicCharacterController;

    private velocityY = 0;

    private velocityX = 0;

    private grounded = false;

    private previousJumpPressed = false;

    constructor(
        RAPIER: typeof RAPIER_TYPE,
        level: Level
    ) {

        this.RAPIER = RAPIER;
        this.level = level;

        //Create the physics world.
        this.world =
            new RAPIER.World({
                x: 0,
                y: -9.81
            });


        
        //Create physical colliders for platforms
        for (
            const platform
            of level.platforms
        ) {

            const colliderDescription =
                RAPIER.ColliderDesc
                    .cuboid(
                        platform.width / 2,
                        platform.height / 2
                    )
                    .setTranslation(
                        platform.x,
                        platform.y
                    );


            this.world.createCollider(
                colliderDescription
            );
        }


        
        //Create the agent's kinematic body.
        const bodyDescription =
            RAPIER.RigidBodyDesc
                .kinematicPositionBased()
                .setTranslation(
                    level.spawn.x,
                    level.spawn.y
                );


        this.agentBody = this.world.createRigidBody(bodyDescription);

        //Give the body a physical shape.
        const colliderDescription = RAPIER.ColliderDesc.cuboid(
            AGENT_HALF_WIDTH,
            AGENT_HALF_HEIGHT
        );


        this.agentCollider =this.world.createCollider(
            colliderDescription,
            this.agentBody
        );


        //character controller 
        this.characterController =
            this.world
                .createCharacterController(
                    0.01
                );
    }


    step(action: AgentAction): void {

        /*
         * Convert left/right outputs into
         * one horizontal direction.
         *
         * right=1, left=0 → +1
         * right=0, left=1 → -1
         * right=1, left=1 → 0
         */
        const horizontalInput = action.right - action.left;

        const jumpPressed = action.jump > 0.5;

        const newJumpPress = jumpPressed && !this.previousJumpPressed;
        
        if (newJumpPress && this.grounded) {
            this.velocityY = JUMP_SPEED;
        }

        this.previousJumpPressed = jumpPressed;

        this.velocityX = horizontalInput * MOVE_SPEED;;

        //gravitiy
        this.velocityY += GRAVITY * FIXED_DT;


        //desired velocity this frame=
        const desiredMovement = {
            x:
                this.velocityX *
                FIXED_DT,

            y:
                this.velocityY *
                FIXED_DT
        };

        //calculate movement with physics and collision
        this.characterController.computeColliderMovement(
            this.agentCollider,
            desiredMovement
        );


        const correctedMovement = this.characterController.computedMovement();

        //Is the character on the ground
        this.grounded = this.characterController.computedGrounded();

        if (this.grounded && this.velocityY < 0) {
            this.velocityY = 0;
        }


        const currentPosition = this.agentBody.translation();

        //Move to the calculated new position
        this.agentBody.setNextKinematicTranslation({
            x: currentPosition.x + correctedMovement.x,
            y: currentPosition.y + correctedMovement.y
        });

        const position = this.agentBody.translation();

        if (position.y < FALL_RESET_Y) {
            this.reset();
        }

        //Physics step
        this.world.step();
    }


    getAgentPosition(): AgentPosition {

        const position = this.agentBody.translation();

        return {
            x: position.x,
            y: position.y
        };
    }

    getSensorReadings(): SensorReading[] {
        const position = this.agentBody.translation();

        return SENSOR_DIRECTIONS.map((direction) => {
            const ray = new this.RAPIER.Ray(
                {
                    x: position.x,
                    y: position.y
                },
                direction
            );

            const hit = this.world.castRay(
                ray,
                SENSOR_RANGE,
                true,
                undefined,
                undefined,
                this.agentCollider
            );

            const distance =
                hit === null
                    ? SENSOR_RANGE
                    : hit.timeOfImpact;

            return {
                direction,
                distance
            };
        });
    }

    reset(): void {

        this.agentBody
            .setTranslation(
                {
                    x: this.level.spawn.x,
                    y: this.level.spawn.y
                },
                true
            );


        this.agentBody
            .setNextKinematicTranslation(
                {
                    x: this.level.spawn.x,
                    y: this.level.spawn.y
                }
            );


        this.velocityY = 0;

        this.grounded = false;

        this.previousJumpPressed = false;
    }

    getObservation(): Observation {
        const position = this.agentBody.translation();
        const readings = this.getSensorReadings();

        const rays = readings.map(
            (reading) =>
                reading.distance / SENSOR_RANGE
        );

        const normalizedVelocityX =
            this.velocityX / MOVE_SPEED;

        const normalizedVelocityY =
            Math.max(
                -1,
                Math.min(
                    1,
                    this.velocityY / MAX_VERTICAL_SPEED
                )
            );

        const normalizedGoalX =
            Math.max(
                -1,
                Math.min(
                    1,
                    (this.level.goal.x - position.x) /
                    this.level.width
                )
            );

        const normalizedGoalY =
            Math.max(
                -1,
                Math.min(
                    1,
                    (this.level.goal.y - position.y) /
                    this.level.height
                )
            );

        return {
            rays,
            velocityX: normalizedVelocityX,
            velocityY: normalizedVelocityY,
            grounded: this.grounded,
            goalX: normalizedGoalX,
            goalY: normalizedGoalY
        };
    }
}